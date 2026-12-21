import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Interstitial } from "@/components/interstitial/interstitial";
import { getWarning } from "@/server/services/redirects";
import { requireOutcome } from "@/server/visitor-request";
import { ContinueButton } from "./continue-button";

export const metadata: Metadata = { title: "Warning", robots: { index: false } };

export default async function WarningPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await requireOutcome(slug, "warning");
  const warning = await getWarning({ host: (await headers()).get("host"), slug });
  if (!warning) notFound();

  return (
    <Interstitial title="Be careful with this Link">
      <p className="text-muted-foreground">
        {warning.reason ?? "It has been reported as possibly unsafe."} It leads to:
      </p>
      <p className="break-all rounded-md border p-3 font-mono text-sm">{warning.destination}</p>
      <ContinueButton slug={warning.slug} />
    </Interstitial>
  );
}
