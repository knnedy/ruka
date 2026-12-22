import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { after } from "next/server";
import { cache } from "react";
import { BioPage } from "@/components/bio/bio-page";
import { pageFontVariables } from "@/lib/pages/fonts";
import { recordPageViewSafely } from "@/server/services/analytics";
import { resolveDomainRoot } from "@/server/services/domains";
import { getPublishedPageById } from "@/server/services/pages";

// The root of a custom Domain, reached through the proxy's rewrite of "/" (ADR 0003, 0012).
const load = cache(async () => {
  const host = (await headers()).get("host")?.toLowerCase() ?? "";
  const root = await resolveDomainRoot(host);
  if (root?.kind !== "page") return { host, root, page: null };
  return { host, root, page: await getPublishedPageById(root.pageId, host) };
});

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await load();
  if (!page) return { robots: { index: false } };
  const { profile, seo } = page.document;
  const title = seo.title ?? (profile.displayName || `@${page.handle}`);
  return { title, description: seo.description ?? (profile.bio || undefined), robots: seo.indexable ? undefined : { index: false, follow: false } };
}

export default async function DomainRoot() {
  const { host, root, page } = await load();
  // The Link's own route records the Click, so the root never counts it twice.
  if (root?.kind === "link") redirect(root.href);
  if (!page) notFound();
  const requestHeaders = new Headers(await headers());
  after(() => recordPageViewSafely({ page: { id: page.id, workspaceId: page.workspaceId }, request: { method: "GET", url: `https://${host}/`, headers: requestHeaders } }));
  return (
    <div className={`${pageFontVariables} min-h-screen`}>
      <BioPage doc={page.document} refs={{ links: page.links, images: page.images }} />
    </div>
  );
}
