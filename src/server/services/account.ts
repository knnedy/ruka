import "server-only";
import { z } from "zod";
import type { Actor } from "@/server/auth/session";
import db from "@/server/db";
import { deleteWorkspaceRows, soleOwnedWorkspaces, updateUserRow } from "@/server/data/account";
import { renameWorkspaceRow } from "@/server/data/workspaces";
import { AppError } from "@/server/errors";
import { storage } from "@/server/storage";
import { requireRole } from "./access";
import { getUploadUrl } from "./uploads";

const nameSchema = z.string().trim().min(1, "Add a name.").max(60, "Use 60 characters or fewer.");
const workspaceNameSchema = z.string().trim().min(1, "Add a name.").max(40, "Use 40 characters or fewer.");

function parse<T>(schema: z.ZodType<T>, value: unknown, field: string): T {
  const r = schema.safeParse(value);
  if (!r.success) throw new AppError("invalid", r.error.issues[0].message, { [field]: [r.error.issues[0].message] });
  return r.data;
}

/** Name and photo shown in the app; the photo is one of the Workspace's avatar uploads. */
export async function updateProfile(actor: Actor, input: { name?: unknown; photoUploadId?: string | null }) {
  const body: { name?: string; image?: string | null } = {};
  if (input.name !== undefined) body.name = parse(nameSchema, input.name, "name");
  if (input.photoUploadId === null) body.image = null;
  else if (input.photoUploadId) {
    const url = await getUploadUrl(actor.workspaceId, input.photoUploadId);
    if (!url) throw new AppError("invalid", "That photo isn't one of your uploads.", { photo: ["That photo isn't one of your uploads."] });
    body.image = url;
  }
  await updateUserRow(actor.userId, body);
  return body;
}

export async function renameWorkspace(actor: Actor, raw: unknown) {
  await requireRole(actor, "owner");
  const name = parse(workspaceNameSchema, raw, "name");
  await renameWorkspaceRow(actor.workspaceId, name);
  return name;
}

/** Runs before Better Auth deletes the user: removes every Workspace only they own. */
export async function deleteAccountData(userId: string) {
  const keys = await db.transaction(async (tx) => {
    const ids = await soleOwnedWorkspaces(tx, userId);
    const all: string[] = [];
    for (const id of ids) all.push(...(await deleteWorkspaceRows(tx, id)));
    return all;
  });
  // Files go after the rows commit; a failed delete leaves an unreachable file, never a broken row.
  await Promise.allSettled(keys.map((k) => storage.delete(k)));
}
