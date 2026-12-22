import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/app/app-shell";

export const metadata: Metadata = { title: "Settings · Ruka" };

// Shell only; the screen itself is built with its feature in Stage 7.
export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" recap="Your profile, appearance and privacy." />
      <PageBody><p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">This screen arrives with its feature.</p></PageBody>
    </>
  );
}
