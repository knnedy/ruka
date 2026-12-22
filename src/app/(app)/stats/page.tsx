import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/app/app-shell";

export const metadata: Metadata = { title: "Stats · Ruka" };

// Shell only; the screen itself is built with its feature in Stage 7.
export default function StatsPage() {
  return (
    <>
      <PageHeader title="Stats" recap="Clicks, sources and places, counted without tracking people." />
      <PageBody><p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">This screen arrives with its feature.</p></PageBody>
    </>
  );
}
