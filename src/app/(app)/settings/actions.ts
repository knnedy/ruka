"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { action } from "@/server/action";
import { requireMember } from "@/server/auth/session";
import { renameWorkspace, updateProfile } from "@/server/services/account";
import { signOutDevice } from "@/server/services/sessions";

export const updateProfileAction = action(
  z.object({ name: z.string().optional(), photoUploadId: z.uuid().nullable().optional() }),
  async (input) => {
    const { actor } = await requireMember();
    const saved = await updateProfile(actor, input);
    revalidatePath("/", "layout");
    return saved;
  },
);

export const renameWorkspaceAction = action(z.object({ name: z.string() }), async ({ name }) => {
  const { actor } = await requireMember();
  const saved = await renameWorkspace(actor, name);
  revalidatePath("/", "layout");
  return saved;
});

export const signOutDeviceAction = action(z.object({ id: z.uuid() }), async ({ id }) => {
  const { user } = await requireMember();
  await signOutDevice(user.id, id);
  revalidatePath("/settings");
  return { id };
});
