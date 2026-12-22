"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { action } from "@/server/action";
import { requireMember } from "@/server/auth/session";
import { addDomain, checkDomain, removeDomain, setDefaultDomain, setDomainRoot } from "@/server/services/domains";

const done = () => { revalidatePath("/domains"); revalidatePath("/settings"); revalidatePath("/links"); };

export const addDomainAction = action(z.object({ hostname: z.string().max(300) }), async ({ hostname }) => {
  const { actor } = await requireMember();
  const domain = await addDomain(actor, hostname);
  done();
  return { id: domain.id, hostname: domain.hostname };
});

export const checkDomainAction = action(z.object({ id: z.uuid() }), async ({ id }) => {
  const { actor } = await requireMember();
  const r = await checkDomain(actor, id);
  if (r.domain.status === "connected") done();
  return { status: r.domain.status, found: r.found, checkedAt: r.domain.lastCheckedAt?.toISOString() ?? null };
});

export const setDefaultDomainAction = action(z.object({ id: z.uuid().nullable() }), async ({ id }) => {
  const { actor } = await requireMember();
  await setDefaultDomain(actor, id);
  done();
  return { id };
});

export const setDomainRootAction = action(z.object({ id: z.uuid(), root: z.unknown() }), async ({ id, root }) => {
  const { actor } = await requireMember();
  await setDomainRoot(actor, id, root);
  revalidatePath("/domains");
  return { id };
});

export const removeDomainAction = action(z.object({ id: z.uuid() }), async ({ id }) => {
  const { actor } = await requireMember();
  await removeDomain(actor, id);
  done();
  return { id };
});
