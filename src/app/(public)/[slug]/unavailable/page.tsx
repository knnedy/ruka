import type { Metadata } from "next";
import { Interstitial } from "@/components/interstitial/interstitial";
import { requireOutcome } from "@/server/visitor-request";

export const metadata: Metadata = { title: "Link unavailable", robots: { index: false } };

export default async function UnavailablePage({ params }: { params: Promise<{ slug: string }> }) {
  await requireOutcome((await params).slug, "paused");
  return (
    <Interstitial title="This Link is paused">
      <p className="text-muted-foreground">Its owner has paused it for now. Try again later.</p>
    </Interstitial>
  );
}
