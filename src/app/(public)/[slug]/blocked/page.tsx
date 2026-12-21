import type { Metadata } from "next";
import { Interstitial } from "@/components/interstitial/interstitial";
import { requireOutcome } from "@/server/visitor-request";

export const metadata: Metadata = { title: "Link blocked", robots: { index: false } };

// The Destination is never shown for blocked Links.
export default async function BlockedPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireOutcome((await params).slug, "blocked");
  return (
    <Interstitial title="This Link has been blocked">
      <p className="text-muted-foreground">
        Ruka blocked it because it leads somewhere harmful, such as a phishing or malware site.
      </p>
    </Interstitial>
  );
}
