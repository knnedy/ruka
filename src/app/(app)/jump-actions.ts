"use server";

import { z } from "zod";
import { action } from "@/server/action";
import { requireMember } from "@/server/auth/session";
import { jumpSearch } from "@/server/services/jump";

export const jumpSearchAction = action(z.object({ q: z.string().max(200) }), async ({ q }) => {
  const { actor } = await requireMember();
  return jumpSearch(actor, q);
});
