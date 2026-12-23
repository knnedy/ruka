"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { siteHost } from "@/lib/links/site-color";
import { getFavicon } from "@/server/preview/favicon";
import { z } from "zod";
import { action } from "@/server/action";
import { requireMember } from "@/server/auth/session";
import { checkDestination } from "@/server/services/link-preview";
import { BULK_MAX, bulkDeleteLinks, bulkUpdateLinks } from "@/server/services/bulk-links";
import { checkSlug, createLink, deleteLink, setLinkStatus, updateLink } from "@/server/services/links";

// Fetch the site's icon after responding, so it's usually cached before the list asks for it.
function warmFavicon(destination: string) {
  const host = siteHost(destination);
  if (host) after(() => getFavicon(host).catch(() => null));
}

export const shortenLink = action(z.object({ destination: z.string().trim().min(1, { error: "Paste a link first" }).max(2048) }), async ({ destination }) => {
  const { actor } = await requireMember();
  const link = await createLink(actor, { destination });
  warmFavicon(link.destination);
  revalidatePath("/links");
  return { id: link.id, slug: link.slug };
});

export const checkDestinationAction = action(z.object({ url: z.string().max(2048) }), async ({ url }) => {
  const { actor } = await requireMember();
  return checkDestination(actor, url, await headers());
});

export const checkSlugAction = action(z.object({ slug: z.string().max(100), linkId: z.uuid().optional() }), async ({ slug, linkId }) => {
  const { actor } = await requireMember();
  return checkSlug(actor, slug, linkId);
});

const saveSchema = z.object({
  id: z.uuid().optional(),
  destination: z.string().trim().min(1, { error: "Paste where the link should go" }).max(2048),
  slug: z.string().trim().max(100).optional(),
  tags: z.array(z.string().max(64)).max(20).default([]),
  // null removes a setting; undefined leaves it unchanged.
  expiresAt: z.iso.datetime({ offset: true }).nullable().optional(),
  password: z.string().max(200).nullable().optional(),
  redirectStatus: z.union([z.literal(301), z.literal(302)]).default(302),
  title: z.string().trim().max(200).nullable().optional(),
  previewTitle: z.string().max(200).nullable().optional(),
  previewDescription: z.string().max(300).nullable().optional(),
});

// Slugs are fixed once created, so Links people have shared keep working.
export const saveLink = action(saveSchema, async ({ id, slug, expiresAt: rawExpiry, title, ...input }) => {
  const { actor } = await requireMember();
  const expiresAt = rawExpiry === undefined ? undefined : rawExpiry === null ? null : new Date(rawExpiry);
  const link = id
    ? await updateLink(actor, id, { ...input, expiresAt, title })
    : await createLink(actor, {
        ...input,
        slug: slug || undefined,
        title: title ?? undefined,
        expiresAt: expiresAt ?? undefined,
        password: input.password ?? undefined,
      });
  warmFavicon(link.destination);
  revalidatePath("/links");
  return { id: link.id, slug: link.slug };
});

export const setLinkStatusAction = action(z.object({ id: z.uuid(), status: z.enum(["active", "paused"]) }), async ({ id, status }) => {
  const { actor } = await requireMember();
  await setLinkStatus(actor, id, status);
  revalidatePath("/links");
  revalidatePath(`/links/${id}`);
  return { status };
});

export const deleteLinkAction = action(z.object({ id: z.uuid() }), async ({ id }) => {
  const { actor } = await requireMember();
  await deleteLink(actor, id);
  revalidatePath("/links");
  return { id };
});

const bulkIds = z.array(z.uuid()).min(1).max(BULK_MAX);

export const bulkUpdateLinksAction = action(
  z.object({
    ids: bulkIds,
    status: z.enum(["active", "paused"]).optional(),
    addTags: z.array(z.string().max(64)).max(10).optional(),
    removeTagIds: z.array(z.uuid()).max(50).optional(),
  }),
  async ({ ids, ...change }) => {
    const { actor } = await requireMember();
    const result = await bulkUpdateLinks(actor, ids, change);
    revalidatePath("/links");
    return result;
  },
);

export const bulkDeleteLinksAction = action(z.object({ ids: bulkIds }), async ({ ids }) => {
  const { actor } = await requireMember();
  const result = await bulkDeleteLinks(actor, ids);
  revalidatePath("/links");
  return result;
});
