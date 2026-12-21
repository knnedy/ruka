import type { Metadata } from "next";
import { Interstitial } from "@/components/interstitial/interstitial";
import { requireOutcome } from "@/server/visitor-request";

export const metadata: Metadata = { title: "Link expired", robots: { index: false } };

export default async function ExpiredPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireOutcome((await params).slug, "expired");
  return (
    <Interstitial title="This Link has expired">
      <p className="text-muted-foreground">
        Whoever shared it set it to stop working after a certain date. Ask them for a new Link.
      </p>
    </Interstitial>
  );
}
