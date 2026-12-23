import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { DestinationBox, Interstitial } from "@/components/interstitial/interstitial";
import { getWarning } from "@/server/services/redirects";
import { requireOutcome } from "@/server/visitor-request";
import { WarningActions } from "./continue-button";

export const metadata: Metadata = { title: "Check where this goes", robots: { index: false } };

export default async function WarningPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await requireOutcome(slug, "warning");
  const warning = await getWarning({ host: (await headers()).get("host"), slug });
  if (!warning) notFound();

  return (
    <Interstitial icon="warn" title="Check where this goes" description={warning.reason ?? "This link was reported as possibly unsafe."} reportSlug={warning.slug}>
      <DestinationBox url={warning.destination} />
      <WarningActions slug={warning.slug} />
    </Interstitial>
  );
}
