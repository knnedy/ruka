import type { Metadata } from "next";
import { PageHeader } from "@/components/app/app-shell";

export const metadata: Metadata = { title: "Links · Ruka" };

// Shell only; the screen itself is built with its feature in Stage 7.
export default function LinksPage() {
  return (
    <>
      <PageHeader title="Links" recap="Your short links, with where they go and how often they’re clicked." />
      <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">This screen arrives with its feature.</p>
    </>
  );
}
