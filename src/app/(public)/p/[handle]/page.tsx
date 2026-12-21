import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { cache } from "react";
import { BioPage } from "@/components/bio/bio-page";
import { env } from "@/lib/env";
import { pageFontVariables } from "@/lib/pages/fonts";
import { recordPageViewSafely } from "@/server/services/analytics";
import { getPublishedPage } from "@/server/services/pages";

// Served at /@handle through a rewrite (ADR 0008). Visitors only ever see the published snapshot.
const load = cache((handle: string) => getPublishedPage(decodeURIComponent(handle)));

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const page = await load((await params).handle);
  if (!page) return { title: "Nothing here · Ruka", robots: { index: false } };
  const { profile, seo } = page.document;
  const title = seo.title ?? (profile.displayName || `@${page.handle}`);
  const description = seo.description ?? (profile.bio || undefined);
  const image = seo.imageUploadId ? page.images[seo.imageUploadId] : profile.avatarUploadId ? page.images[profile.avatarUploadId] : undefined;
  return {
    metadataBase: new URL(`https://${env.NEXT_PUBLIC_SHORT_DOMAIN}`),
    title,
    description,
    alternates: { canonical: `/@${page.handle}` },
    openGraph: { title, description, url: `/@${page.handle}`, images: image ? [image] : undefined, type: "profile" },
    twitter: { card: image ? "summary_large_image" : "summary", title, description },
    robots: seo.indexable ? undefined : { index: false, follow: false },
  };
}

export default async function PublicPage({ params }: { params: Promise<{ handle: string }> }) {
  const page = await load((await params).handle);
  if (!page) notFound();

  const requestHeaders = new Headers(await headers());
  const visit = { method: "GET", url: `https://${requestHeaders.get("host") ?? env.NEXT_PUBLIC_SHORT_DOMAIN}/@${page.handle}`, headers: requestHeaders };
  // Counted after the response, through the same private, bot-filtered pipeline as Clicks.
  after(() => recordPageViewSafely({ page: { id: page.id, workspaceId: page.workspaceId }, request: visit }));

  return (
    <div className={`${pageFontVariables} min-h-screen`}>
      <BioPage doc={page.document} refs={{ links: page.links, images: page.images }} />
    </div>
  );
}
