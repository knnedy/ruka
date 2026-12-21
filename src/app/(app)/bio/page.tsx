import type { Metadata } from "next";
import { PageHeader } from "@/components/app/app-shell";

export const metadata: Metadata = { title: "Bio page · Ruka" };

// Shell only; the screen itself is built with its feature in Stage 7.
export default function BioPagePage() {
  return (
    <>
      <PageHeader title="Bio page" recap="One page for all your links, with 12 themes." />
      <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">This screen arrives with its feature.</p>
    </>
  );
}
