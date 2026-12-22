import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/app/app-shell";

export const metadata: Metadata = { title: "QR codes · Ruka" };

// Shell only; the screen itself is built with its feature in Stage 7.
export default function QrCodesPage() {
  return (
    <>
      <PageHeader title="QR codes" recap="Every short link has a QR code you can style and print." />
      <PageBody><p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">This screen arrives with its feature.</p></PageBody>
    </>
  );
}
