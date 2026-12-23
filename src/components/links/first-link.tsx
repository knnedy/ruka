import Link from "next/link";
import { FileText, Globe, QrCode } from "lucide-react";
import { QuickShorten } from "./quick-shorten";

const STARTS = [
  { href: "/bio", icon: FileText, title: "Make your link in bio", text: "All your links on one page, 24 themes" },
  { href: "/qr", icon: QrCode, title: "Make a QR code", text: "For menus, posters and packaging" },
  { href: "/domains", icon: Globe, title: "Use your own domain", text: "Like go.yourbrand.com" },
];

/** First run: one job, paste a link. */
export function FirstLink({ host }: { host: string }) {
  return (
    <div className="mx-auto max-w-[720px] py-[8vh] text-center">
      <svg viewBox="0 0 120 56" className="mx-auto mb-2 h-14 w-[120px] text-brand" aria-hidden>
        <circle cx="12" cy="46" r="6" fill="currentColor" />
        <path d="M12 46C28 -2 84 -6 104 40" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 10" />
        <path d="m93 38 11.5 4 2.5-12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h1 className="text-[34px] font-bold tracking-[-0.035em]">Make your first link</h1>
      <p className="mx-auto mt-2 mb-6 max-w-[480px] text-base text-ink-2">
        Paste any long link. You&rsquo;ll get a short one to share, a QR code to print, and stats on every click.
      </p>
      <div className="text-left"><QuickShorten host={host} size="large" autoFocus /></div>
      <div className="mt-6 grid gap-3 text-left sm:grid-cols-3">
        {STARTS.map(({ href, icon: Icon, title, text }) => (
          <Link key={href} href={href} className="rounded-xl border bg-surface p-4 transition-colors hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <span className="mb-2.5 grid size-9 place-items-center rounded-[10px] bg-sunken"><Icon className="size-[18px]" aria-hidden /></span>
            <b className="block font-semibold">{title}</b>
            <span className="text-[13.5px] text-muted-foreground">{text}</span>
          </Link>
        ))}
      </div>
      <p className="mt-6 text-[13.5px] text-muted-foreground">
        Moving from Bitly or another tool? <Link href="/settings#data" className="font-semibold text-ink underline underline-offset-4 hover:text-brand">Import your links</Link>
      </p>
    </div>
  );
}
