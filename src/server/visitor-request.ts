import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { resolveRedirect, type RedirectOutcome } from "@/server/services/redirects";

type GatedKind = Exclude<RedirectOutcome["kind"], "redirect" | "not_found">;

// Interstitial pages re-check the Link: if its state changed, send the visitor back to it.
export async function requireOutcome(slug: string, kind: GatedKind) {
  const requestHeaders = await headers();
  const outcome = await resolveRedirect({ host: requestHeaders.get("host"), slug });
  if (outcome.kind === "not_found") notFound();
  if (outcome.kind !== kind) redirect(`/${slug}`);
  return outcome;
}
