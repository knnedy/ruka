import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Arc } from "@/components/ruka/arc";
import { DestinationBox, Interstitial } from "@/components/interstitial/interstitial";
import { buttonVariants } from "@/components/ui/button";
import { AppError } from "@/server/errors";
import { inspectLink, type LinkInspection } from "@/server/services/inspector";
import { ReportForm } from "./report-form";

export const metadata: Metadata = { title: "Where does this link go?", robots: { index: false } };

const STATUS: Record<LinkInspection["status"], { label: string; tone: string }> = {
  active: { label: "Working", tone: "text-ok" },
  paused: { label: "Paused by its owner", tone: "text-ink" },
  expired: { label: "Expired", tone: "text-ink" },
  password: { label: "Needs a password, so where it goes is hidden", tone: "text-ink" },
  warned: { label: "Flagged as possibly unsafe", tone: "text-warn" },
  blocked: { label: "Blocked as harmful", tone: "text-danger" },
};

// Served at /slug+ through a rewrite (ADR 0008).
export default async function InspectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const requestHeaders = await headers();
  const link = await inspectLink({ host: requestHeaders.get("host"), slug, headers: requestHeaders }).catch(
    (error: unknown) => {
      if (error instanceof AppError && error.code === "limit_exceeded") return "limited" as const;
      throw error;
    },
  );
  if (link === "limited") {
    return <Interstitial icon="clock" title="Slow down" description="Too many lookups. Try again in a minute." />;
  }
  if (!link) notFound();

  const short = link.shortUrl.replace(/^https?:\/\//, "");
  const status = STATUS[link.status];
  return (
    <Interstitial icon="check" title="Where this link goes">
      <div className="flex items-center justify-center gap-2 font-semibold">
        {short}
        <Arc className="text-brand" label="goes to" />
      </div>
      {link.destination && <DestinationBox label={link.title ?? "It goes to"} url={link.destination} />}
      <dl className="divide-y rounded-xl border bg-surface text-sm">
        <div className="flex justify-between gap-3 px-3 py-2.5"><dt className="text-muted-foreground">Status</dt><dd className={`text-right font-semibold ${status.tone}`}>{status.label}</dd></div>
        <div className="flex justify-between gap-3 px-3 py-2.5"><dt className="text-muted-foreground">Created</dt><dd className="font-semibold">{link.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</dd></div>
      </dl>
      {link.status !== "blocked" && link.destination && (
        <a href={`/${link.slug}`} className={buttonVariants({ variant: "brand", size: "lg" })}>Continue to the link</a>
      )}
      <ReportForm slug={link.slug} />
    </Interstitial>
  );
}
