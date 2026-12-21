import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ruka/logo";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Nothing here · Ruka", robots: { index: false } };

// Unknown Slugs and any other missing page.
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="px-7 py-[22px]">
        <Link href="/" className="inline-flex rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"><Logo /></Link>
      </header>
      <main className="mx-auto my-auto max-w-[520px] px-5 py-10 text-center">
        <svg viewBox="0 0 220 110" className="mx-auto mb-2.5 h-[110px] w-[220px] text-brand" aria-hidden>
          <circle cx="24" cy="92" r="8" fill="currentColor" />
          <path d="M24 92C50 10 120 0 150 60" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 13" />
          <path d="M174 84h28M164 94h48" className="stroke-line-2" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <h1 className="text-[34px] font-bold tracking-[-0.035em]">Nothing at this link</h1>
        <p className="mt-2 mb-6 text-base text-ink-2">Check the spelling with whoever sent it. It may also have been deleted.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>Go to Ruka</Link>
          <Link href="/sign-up" className={buttonVariants({ variant: "brand", size: "lg" })}>Make your own short link</Link>
        </div>
      </main>
    </div>
  );
}
