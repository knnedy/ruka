import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Interstitial } from "@/components/interstitial/interstitial";
import { AppError } from "@/server/errors";
import { inspectLink, type LinkInspection } from "@/server/services/inspector";
import { ReportForm } from "./report-form";

export const metadata: Metadata = { title: "Where does this Link go?", robots: { index: false } };

const STATUS: Record<LinkInspection["status"], string> = {
  active: "Active",
  paused: "Paused by its owner",
  expired: "Expired",
  password: "Protected by a password, so its Destination is hidden",
  warned: "Flagged as possibly unsafe",
  blocked: "Blocked as harmful",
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
    return (
      <Interstitial title="Slow down">
        <p className="text-muted-foreground">Too many lookups. Try again in a minute.</p>
      </Interstitial>
    );
  }
  if (!link) notFound();

  return (
    <Interstitial title="Where does this Link go?">
      <dl className="grid gap-2 text-sm">
        <dt className="text-muted-foreground">Short Link</dt>
        <dd className="font-mono">{link.shortUrl}</dd>
        {link.destination && (
          <>
            <dt className="text-muted-foreground">Goes to</dt>
            <dd className="break-all font-mono">{link.destination}</dd>
          </>
        )}
        {link.title && (
          <>
            <dt className="text-muted-foreground">Title</dt>
            <dd>{link.title}</dd>
          </>
        )}
        <dt className="text-muted-foreground">Status</dt>
        <dd>{STATUS[link.status]}</dd>
        <dt className="text-muted-foreground">Created</dt>
        <dd>{link.createdAt.toISOString().slice(0, 10)}</dd>
      </dl>
      {link.status !== "blocked" && link.destination && (
        <a className="underline" href={`/${link.slug}`}>
          Visit the Link
        </a>
      )}
      <ReportForm slug={link.slug} />
    </Interstitial>
  );
}
