"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { action } from "@/server/action";
import { requireMember } from "@/server/auth/session";
import { createLink } from "@/server/services/links";

export const shortenLink = action(z.object({ destination: z.string().trim().min(1, { error: "Paste a link first" }).max(2048) }), async ({ destination }) => {
  const { actor } = await requireMember();
  const link = await createLink(actor, { destination });
  revalidatePath("/links");
  return { id: link.id, slug: link.slug };
});
