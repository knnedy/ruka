import Link from "next/link";
import { Bot, Download, FileUp, ShieldCheck, UserRound } from "lucide-react";
import { BioPage } from "@/components/bio/bio-page";
import { Arc } from "@/components/ruka/arc";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { pageFontVariables } from "@/lib/pages/fonts";
import { tagColor } from "@/lib/links/tag-color";
import { qrSvg } from "@/lib/qr/svg";
import { DEFAULT_QR_STYLE } from "@/lib/qr/style";
import { SAMPLE_LINKS, SAMPLE_PAGES, SAMPLE_REFS } from "./samples";

function Heading({ id, kicker, title, children }: { id: string; kicker: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="max-w-[560px]">
      <p id={`${id}-k`} className="text-[13px] font-semibold text-brand-ink">{kicker}</p>
      <h2 className="mt-2 text-[32px] leading-[1.08] font-extrabold tracking-[-0.035em] text-balance sm:text-[40px]">{title}</h2>
      <p className="mt-4 text-[16px] leading-relaxed text-ink-2">{children}</p>
    </div>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 grid gap-2.5 text-[15px] text-ink-2">
      {items.map((t) => (
        <li key={t} className="flex gap-3"><Arc className="mt-[5px] h-3 w-6 text-brand" />{t}</li>
      ))}
    </ul>
  );
}

const section = "mx-auto max-w-[1180px] scroll-mt-20 px-5 py-16 md:px-9 lg:py-20";

export function LinksSection() {
  return (
    <section id="links" aria-labelledby="links-k" className={cn(section, "grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]")}>
      <div>
        <Heading id="links" kicker="Links" title="A short link for everything you share">
          Paste a link anywhere in Ruka and it&rsquo;s short and copied. Choose the ending, or let Ruka make one.
        </Heading>
        <Points items={["Expiry dates, passwords and 301 or 302 redirects", "Tags, search, and changes to many links at once", "Your own domain, like go.yourbrand.com", "Bring your links from Bitly, take them all as a CSV"]} />
      </div>
      <div className="overflow-hidden rounded-[18px] bg-surface shadow-[0_0_0_1px_var(--line),0_24px_60px_-30px_rgb(0_0_0/0.2)]" role="img" aria-label="A list of short links with their destinations and clicks">
        <div className="flex items-center gap-2 border-b px-5 py-3 text-[12.5px] font-semibold text-muted-foreground">
          <span className="rounded-md bg-sunken px-2 py-0.5 text-ink">All 4</span><span className="px-2">Active 4</span><span className="px-2">Paused 0</span>
          <span className="ml-auto max-sm:hidden">Newest</span>
        </div>
        {SAMPLE_LINKS.map((l) => (
          <div key={l.slug} className="flex items-center gap-3 border-b px-5 py-3.5 last:border-b-0">
            <span className="grid size-[30px] shrink-0 place-items-center rounded-lg bg-sunken text-[13px] font-bold text-ink-2">{l.host[0].toUpperCase()}</span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <b className="truncate text-[14.5px] font-semibold tracking-[-0.01em]"><span className="font-medium text-muted-foreground">ruka.to/</span>{l.slug}</b>
                {l.state && <span className="max-sm:hidden inline-flex h-5 shrink-0 items-center rounded-md bg-sunken px-1.5 text-[11.5px] font-semibold text-ink-2">{l.state}</span>}
              </span>
              <span className="flex min-w-0 items-center gap-2 text-[13px] text-muted-foreground">
                <Arc className="h-[10px] w-5 text-line-2 max-sm:hidden" />
                <span className="truncate"><b className="font-medium text-ink-2">{l.host}</b>{l.path}</span>
              </span>
            </span>
            <span className="hidden gap-1 lg:flex">
              {l.tags.map((t) => (
                <span key={t} className="inline-flex h-[22px] items-center gap-[5px] rounded-full px-2 text-xs text-ink-2 shadow-[inset_0_0_0_1px_var(--line-2)]"><i className="size-1.5 rounded-[2px]" style={{ background: tagColor(t) }} />{t}</span>
              ))}
            </span>
            <span className="w-[76px] shrink-0 text-right text-[14px]">
              <b className="font-semibold">{l.clicks.toLocaleString("en-US")}</b>
              <small className="block text-xs font-semibold text-ok">+{l.week}</small>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function BioSection() {
  return (
    <section id="bio" aria-labelledby="bio-k" className={section}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Heading id="bio" kicker="Link in bio" title="One page for all your links">
          Start from 24 themes, then change any colour, font, button or background. Your page lives at ruka.to/@you, or on your own domain.
        </Heading>
        <Link href="/sign-up" className={buttonVariants({ variant: "outline" })}>Make your page</Link>
      </div>
      <div className={cn(pageFontVariables, "mt-12 grid gap-6 sm:grid-cols-3")}>
        {SAMPLE_PAGES.map(({ label, doc }, i) => (
          <figure key={label} className={cn("flex flex-col items-center", i === 1 && "sm:-translate-y-6", i > 0 && "max-sm:hidden")}>
            <div aria-hidden className="w-full max-w-[300px] overflow-hidden rounded-[34px] bg-ink p-[7px] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]">
              {/* Drawn at a real phone's width, then scaled down, so the theme looks as it does on a phone. */}
              <div inert className="h-[560px] overflow-hidden rounded-[28px]">
                <div className="h-[764px] w-[390px] origin-top-left scale-[0.733] [&>div]:min-h-full">
                  <BioPage doc={doc} refs={SAMPLE_REFS} preview />
                </div>
              </div>
            </div>
            <figcaption className="mt-4 text-[13px] text-muted-foreground">{doc.profile.displayName}&rsquo;s page in the <b className="font-semibold text-ink-2">{label}</b> theme</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function QrSection() {
  const codes = [
    { ...DEFAULT_QR_STYLE, caption: "Scan for the menu" },
    { ...DEFAULT_QR_STYLE, dots: "dot" as const, foreground: "#1f3d2b", background: "#fbf6ec", caption: "Book a class" },
    { ...DEFAULT_QR_STYLE, dots: "square" as const, foreground: "#ffffff", background: "#17171a", caption: "NYE tickets" },
  ];
  return (
    <section id="qr" aria-labelledby="qr-k" className={cn(section, "grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]")}>
      <div>
        <Heading id="qr" kicker="QR codes" title="Print it once. Change where it goes.">
          Every code opens a short link, so you can point it somewhere new after the menus are printed. Scans show up in your stats.
        </Heading>
        <Points items={["Round, dot or square, in your colours", "A caption under the code, like “Scan for the menu”", "PNG sharp enough for an A4 poster, or SVG for print"]} />
      </div>
      <div className="grid grid-cols-2 items-end gap-4 sm:grid-cols-3 sm:gap-6">
        {codes.map((style, i) => (
          <div key={style.caption} role="img" aria-label={`QR code: ${style.caption}`}
            className={cn("overflow-hidden rounded-2xl shadow-[0_0_0_1px_var(--line),0_18px_40px_-24px_rgb(0_0_0/0.3)] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full", i === 1 && "-translate-y-5", i === 2 && "max-sm:hidden")}
            dangerouslySetInnerHTML={{ __html: qrSvg(`https://ruka.to/${["winter", "kiln", "rooftop"][i]}?qr=1`, style) }} />
        ))}
      </div>
    </section>
  );
}

const BARS = [18, 22, 19, 25, 31, 27, 24, 29, 35, 33, 30, 38, 42, 39, 36, 44, 48, 41, 46, 52, 49, 55, 51, 58, 62, 57, 60, 66, 63, 70];
const FACTS = [
  { icon: ShieldCheck, title: "No IP addresses", text: "A click keeps a rough place and the device, never the address it came from." },
  { icon: UserRound, title: "Your visits don't count", text: "Opening your own links while signed in isn't added to your stats." },
  { icon: Bot, title: "Bots are left out", text: "Link previews, crawlers and scanners are filtered before anything is counted." },
];

export function StatsSection() {
  const max = Math.max(...BARS);
  return (
    <section id="stats" aria-labelledby="stats-k" className={section}>
      <Heading id="stats" kicker="Stats" title="Count the clicks, not the people">
        See where clicks come from, where people are and what they use, without cookies or fingerprints. No banner to show, nothing to switch on.
      </Heading>
      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="rounded-[18px] bg-surface p-6 shadow-[0_0_0_1px_var(--line)]" role="img" aria-label="Chart: clicks rising over 30 days, mostly from Instagram and QR scans">
          <p className="text-[13px] text-muted-foreground">Clicks, last 30 days</p>
          <p className="mt-1 text-[34px] font-extrabold tracking-[-0.035em]">1,284 <span className="text-[15px] font-semibold tracking-normal text-ok">+18%</span></p>
          <div className="mt-6 flex h-[150px] items-end gap-[3px]">
            {BARS.map((b, i) => <span key={i} className={cn("flex-1 rounded-t-[3px]", i === BARS.length - 1 ? "bg-brand" : "bg-ink/80 dark:bg-ink/70")} style={{ height: `${(b / max) * 100}%` }} />)}
          </div>
          <div className="mt-6 grid gap-2 text-[13.5px] sm:grid-cols-3">
            {[["Instagram", "41%"], ["QR scans", "23%"], ["WhatsApp", "17%"]].map(([k, v]) => (
              <span key={k} className="flex items-center justify-between rounded-lg bg-sunken px-3 py-2"><span className="text-ink-2">{k}</span><b className="font-semibold">{v}</b></span>
            ))}
          </div>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-[18px] bg-line shadow-[0_0_0_1px_var(--line)]">
          {FACTS.map((f) => (
            <li key={f.title} className="flex gap-4 bg-surface p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-sunken text-ink-2"><f.icon className="size-[18px]" aria-hidden /></span>
              <span><b className="block font-semibold">{f.title}</b><span className="text-[14px] text-muted-foreground">{f.text}</span></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DataSection() {
  return (
    <section aria-labelledby="data-h" className="mx-auto max-w-[1180px] px-5 md:px-9">
      <div className="grid gap-6 rounded-[22px] bg-sunken p-7 sm:p-10 md:grid-cols-2">
        <h2 id="data-h" className="text-[26px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[30px]">Your links are yours.</h2>
        <div className="grid gap-4 text-[15px] text-ink-2">
          <p className="flex gap-3"><FileUp className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />Moving from Bitly or another tool? Import a CSV and keep your custom endings where they&rsquo;re free.</p>
          <p className="flex gap-3"><Download className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />Download every link and every click as a spreadsheet, whenever you like.</p>
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ signedIn }: { signedIn: boolean }) {
  return (
    <section aria-labelledby="cta-h" className="mx-auto max-w-[1180px] px-5 py-24 text-center md:px-9 lg:py-32">
      <svg viewBox="0 0 120 56" className="mx-auto mb-4 h-14 w-[120px] text-brand" aria-hidden>
        <circle cx="12" cy="46" r="6" fill="currentColor" />
        <path d="M12 46C28 -2 84 -6 104 40" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 10" />
        <path d="m93 38 11.5 4 2.5-12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h2 id="cta-h" className="text-balance text-[36px] leading-[1.05] font-extrabold tracking-[-0.04em] sm:text-[48px]">Make your first link</h2>
      <p className="mx-auto mt-4 max-w-[440px] text-[16px] text-ink-2">It takes a minute. Paste a long link and share the short one.</p>
      <Link href={signedIn ? "/links" : "/sign-up"} className={cn(buttonVariants({ variant: "brand" }), "mt-8 h-12 px-7 text-[15px]")}>{signedIn ? "Open Ruka" : "Get started"}</Link>
    </section>
  );
}

export function HomeFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-8 text-[13px] text-muted-foreground md:px-9">
        <span className="font-semibold text-ink-2">ruka</span>
        <span>Short links, QR codes and a link in bio.</span>
        <nav aria-label="Footer" className="ml-auto flex gap-5">
          {signedIn ? <Link href="/links" className="hover:text-ink">Open Ruka</Link> : <>
            <Link href="/sign-in" className="hover:text-ink">Sign in</Link>
            <Link href="/sign-up" className="hover:text-ink">Get started</Link>
          </>}
        </nav>
      </div>
    </footer>
  );
}
