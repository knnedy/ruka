import type { Metadata } from "next";
import Link from "next/link";
import { Interstitial } from "@/components/interstitial/interstitial";
import { buttonVariants } from "@/components/ui/button";
import { requireOutcome } from "@/server/visitor-request";

export const metadata: Metadata = { title: "Link expired", robots: { index: false } };

export default async function ExpiredPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await requireOutcome(slug, "expired");
  return (
    <Interstitial
      icon="clock"
      title="This link has ended"
      description="Whoever shared it set it to stop working after a certain date. Ask them for a new link."
      reportSlug={slug}
    >
      <Link href="/sign-up" className={buttonVariants({ variant: "outline", size: "lg" })}>Make your own short link</Link>
    </Interstitial>
  );
}
