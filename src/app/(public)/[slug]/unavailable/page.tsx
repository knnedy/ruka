import type { Metadata } from "next";
import { Interstitial } from "@/components/interstitial/interstitial";
import { requireOutcome } from "@/server/visitor-request";

export const metadata: Metadata = { title: "Link paused", robots: { index: false } };

export default async function UnavailablePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await requireOutcome(slug, "paused");
  return <Interstitial icon="pause" title="This link is paused" description="Its owner paused it for now. Try again later." reportSlug={slug} />;
}
