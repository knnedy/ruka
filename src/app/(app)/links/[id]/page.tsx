import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Arc } from "@/components/ruka/arc";
import { requireMember } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { getLink } from "@/server/services/links";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Link · Ruka" };

// Shell only; the full Link details screen lands with its stats later in Stage 7.
export default async function LinkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { actor } = await requireMember();
  const link = await getLink(actor, id).catch((e: unknown) => {
    if (e instanceof AppError && e.code === "not_found") notFound();
    throw e;
  });
  return (
    <div className="px-4 py-4 md:px-6 md:py-5">
      <Link href="/links" className="mb-3.5 inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-ink"><ChevronLeft className="size-4" />Links</Link>
      <h1 className="text-[28px] font-bold tracking-[-0.03em]"><span className="font-medium text-muted-foreground">{env.NEXT_PUBLIC_SHORT_DOMAIN}/</span>{link.slug}</h1>
      <p className="mt-1 flex items-center gap-2 break-all text-muted-foreground"><Arc className="text-brand" label="goes to" />{link.destination}</p>
      <p className="mt-6 rounded-xl border border-dashed p-8 text-center text-muted-foreground">Clicks, sources and settings for this link arrive with Link details.</p>
    </div>
  );
}
