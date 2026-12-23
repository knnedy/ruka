import type { Metadata } from "next";
import { Interstitial } from "@/components/interstitial/interstitial";
import { requireOutcome } from "@/server/visitor-request";

export const metadata: Metadata = { title: "Link blocked", robots: { index: false } };

// The Destination is never shown for blocked Links.
export default async function BlockedPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireOutcome((await params).slug, "blocked");
  return (
    <Interstitial
      icon="blocked"
      title="We blocked this link"
      description="It was checked and leads somewhere harmful, such as a phishing or malware site."
    />
  );
}
