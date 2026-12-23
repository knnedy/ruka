"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { action } from "@/server/action";
import { requireMember } from "@/server/auth/session";
import { saveQrStyle } from "@/server/services/qr";

export const saveQrStyleAction = action(z.object({ id: z.uuid(), style: z.unknown() }), async ({ id, style }) => {
  const { actor } = await requireMember();
  const saved = await saveQrStyle(actor, id, style);
  revalidatePath("/qr");
  revalidatePath(`/links/${id}`);
  return saved;
});
