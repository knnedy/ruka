import "server-only";
import { customAlphabet } from "nanoid";
import { GENERATED_SLUG_ALPHABET, GENERATED_SLUG_LENGTH, normalizeSlug, slugProblem } from "@/lib/links/slug";
import type { Actor } from "@/server/auth/session";
import { hashPassword } from "better-auth/crypto";
import {
  findWorkspaceLink,
  insertLink,
  isSlugInUse,
  isSlugRetired,
  lockSlug,
  retireAndDeleteLink,
  updateLinkRow,
} from "@/server/data/links";
import db from "@/server/db";
import { isUniqueViolation } from "@/server/db/errors";
import { AppError } from "@/server/errors";
import { requireRole } from "./access";
import { getSharedDomain } from "./domains";
import { consumeDaily, dailyLinkAllowance } from "./limits";
import { checkDestinationShape, checkThreat } from "./safety";

const generateSlug = customAlphabet(GENERATED_SLUG_ALPHABET, GENERATED_SLUG_LENGTH);
const GENERATE_ATTEMPTS = 5;

export type CreateLinkInput = {
  destination: string;
  slug?: string;
  title?: string;
  description?: string;
};

function slugError(code: "invalid" | "conflict", message: string) {
  return new AppError(code, message, { slug: [message] });
}

function destinationError(message: string) {
  return new AppError("invalid", message, { destination: [message] });
}

async function vetDestination(raw: string) {
  const shape = checkDestinationShape(raw);
  if (!shape.ok) throw destinationError(shape.message);
  const verdict = await checkThreat(shape.url);
  if (verdict === "block") throw destinationError("That URL has been flagged as harmful.");
  return {
    destination: shape.url,
    flag: verdict === "warn" ? ("warned" as const) : ("none" as const),
    safetyCheckedAt: verdict === "unknown" ? null : new Date(),
  };
}

export async function createLink(actor: Actor, input: CreateLinkInput) {
  await requireRole(actor, "editor");
  const vetted = await vetDestination(input.destination);
  const domain = await getSharedDomain();

  const custom = input.slug === undefined ? undefined : normalizeSlug(input.slug);
  if (custom !== undefined) {
    const problem = slugProblem(custom);
    if (problem) throw slugError("invalid", problem);
  }

  for (let attempt = 0; attempt < (custom ? 1 : GENERATE_ATTEMPTS); attempt++) {
    const slug = custom ?? generateSlug();
    const result = await db.transaction(async (tx) => {
      await lockSlug(tx, domain.id, slug);
      if (await isSlugRetired(tx, domain.id, slug)) return "retired" as const;
      if (await isSlugInUse(tx, domain.id, slug)) return "taken" as const;
      await consumeDaily(tx, actor.workspaceId, "links_created", await dailyLinkAllowance(tx, actor.workspaceId));
      return insertLink(tx, {
        workspaceId: actor.workspaceId,
        domainId: domain.id,
        slug,
        ...vetted,
        title: input.title,
        description: input.description,
        createdById: actor.userId,
      });
    }).catch((error: unknown) => {
      if (isUniqueViolation(error)) return "taken" as const;
      throw error;
    });

    if (typeof result === "object") return result;
    if (custom && result === "retired") {
      throw slugError("conflict", "That Slug was retired and can't be used again.");
    }
    if (custom) throw slugError("conflict", "That Slug is taken.");
  }
  throw new AppError("conflict", "Couldn't generate a free Slug. Try again.");
}

export const LINK_PASSWORD_MIN = 4;
export const LINK_PASSWORD_MAX = 128;

export type UpdateLinkInput = {
  destination?: string;
  title?: string | null;
  description?: string | null;
  expiresAt?: Date | null;
  password?: string | null;
  redirectStatus?: 301 | 302;
  previewTitle?: string | null;
  previewDescription?: string | null;
};

async function requireWorkspaceLink(actor: Actor, id: string) {
  const link = await findWorkspaceLink(db, actor.workspaceId, id);
  if (!link) throw new AppError("not_found", "That Link doesn't exist.");
  return link;
}

export async function getLink(actor: Actor, id: string) {
  await requireRole(actor, "viewer");
  return requireWorkspaceLink(actor, id);
}

export async function updateLink(actor: Actor, id: string, input: UpdateLinkInput) {
  await requireRole(actor, "editor");
  await requireWorkspaceLink(actor, id);

  const { destination, password, expiresAt, ...rest } = input;
  const values: Parameters<typeof updateLinkRow>[2] = { ...rest };
  if (destination !== undefined) Object.assign(values, await vetDestination(destination));
  if (expiresAt !== undefined) {
    if (expiresAt && expiresAt.getTime() <= Date.now()) {
      throw new AppError("invalid", "Choose an expiry in the future.", { expiresAt: ["Choose an expiry in the future."] });
    }
    values.expiresAt = expiresAt;
  }
  if (password !== undefined) {
    if (password !== null && (password.length < LINK_PASSWORD_MIN || password.length > LINK_PASSWORD_MAX)) {
      const message = `Use ${LINK_PASSWORD_MIN}–${LINK_PASSWORD_MAX} characters.`;
      throw new AppError("invalid", message, { password: [message] });
    }
    values.passwordHash = password === null ? null : await hashPassword(password);
  }
  return db.transaction((tx) => updateLinkRow(tx, id, values));
}

export async function setLinkStatus(actor: Actor, id: string, status: "active" | "paused") {
  await requireRole(actor, "editor");
  await requireWorkspaceLink(actor, id);
  return db.transaction((tx) => updateLinkRow(tx, id, { status }));
}

// The Slug is retired in the same transaction, so it can never be issued again (ADR 0004).
export async function deleteLink(actor: Actor, id: string) {
  await requireRole(actor, "editor");
  const link = await requireWorkspaceLink(actor, id);
  await db.transaction(async (tx) => {
    await lockSlug(tx, link.domainId, link.slug);
    await retireAndDeleteLink(tx, link);
  });
}
