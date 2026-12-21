import type { Metadata } from "next";
import { Interstitial } from "@/components/interstitial/interstitial";
import { requireOutcome } from "@/server/visitor-request";
import { UnlockForm } from "./unlock-form";

export const metadata: Metadata = { title: "Password required", robots: { index: false } };

export default async function UnlockPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const outcome = await requireOutcome(slug, "password");
  return (
    <Interstitial title="This Link needs a password">
      <p className="text-muted-foreground">Ask whoever shared it for the password.</p>
      <UnlockForm slug={outcome.slug} />
    </Interstitial>
  );
}
