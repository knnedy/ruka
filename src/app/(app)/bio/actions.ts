"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { action } from "@/server/action";
import { requireMember } from "@/server/auth/session";
import { createPage, deletePage, discardDraft, publishPage, renamePage, saveDraft } from "@/server/services/pages";

const id = z.uuid();

export const createPageAction = action(z.object({ handle: z.string().max(100), name: z.string().max(80).default("") }), async (input) => {
  const { actor, user } = await requireMember();
  const page = await createPage(actor, { ...input, displayName: user.name });
  revalidatePath("/bio");
  return { id: page.id };
});

// The editor autosaves the whole document; the service validates it.
export const saveDraftAction = action(z.object({ id, document: z.unknown() }), async ({ id: pageId, document }) => {
  const { actor } = await requireMember();
  return saveDraft(actor, pageId, document);
});

export const publishPageAction = action(z.object({ id }), async ({ id: pageId }) => {
  const { actor } = await requireMember();
  return publishPage(actor, pageId);
});

export const discardDraftAction = action(z.object({ id }), async ({ id: pageId }) => {
  const { actor } = await requireMember();
  await discardDraft(actor, pageId);
  return null;
});

export const renamePageAction = action(z.object({ id, handle: z.string().max(100).optional(), name: z.string().max(80).optional() }), async ({ id: pageId, ...input }) => {
  const { actor } = await requireMember();
  const page = await renamePage(actor, pageId, input);
  revalidatePath("/bio");
  return { handle: page.handle, name: page.name };
});

export const deletePageAction = action(z.object({ id }), async ({ id: pageId }) => {
  const { actor } = await requireMember();
  await deletePage(actor, pageId);
  revalidatePath("/bio");
  return null;
});
