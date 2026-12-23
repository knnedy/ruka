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
import { setLinkTags } from "@/server/data/tags";
import db from "@/server/db";
import { isUniqueViolation } from "@/server/db/errors";
import { AppError } from "@/server/errors";
import { requireRole } from "./access";
import { getDefaultDomain } from "./domains";
import { consumeDaily, dailyLinkAllowance, LIMITS } from "./limits";
import { checkDestinationShape, checkThreat } from "./safety";

const generateSlug = customAlphabet(GENERATED_SLUG_ALPHABET, GENERATED_SLUG_LENGTH);
const GENERATE_ATTEMPTS = 5;

export type LinkOptions = {
  expiresAt?: Date | null;
  password?: string | null;
  redirectStatus?: 301 | 302;
  previewTitle?: string | null;
  previewDescription?: string | null;
  tags?: string[];
};

export type CreateLinkInput = LinkOptions & {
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

export const LINK_PASSWORD_MIN = 4;
export const LINK_PASSWORD_MAX = 128;

// Validates the optional settings shared by create and update; undefined means "leave as is".
async function optionValues(input: LinkOptions) {
  const values: { expiresAt?: Date | null; passwordHash?: string | null; redirectStatus?: 301 | 302; previewTitle?: string | null; previewDescription?: string | null } = {};
  if (input.expiresAt !== undefined) {
    if (input.expiresAt && input.expiresAt.getTime() <= Date.now()) {
      throw new AppError("invalid", "Choose an expiry in the future.", { expiresAt: ["Choose an expiry in the future."] });
    }
    values.expiresAt = input.expiresAt;
  }
  if (input.password !== undefined) {
    if (input.password !== null && (input.password.length < LINK_PASSWORD_MIN || input.password.length > LINK_PASSWORD_MAX)) {
      const message = `Use ${LINK_PASSWORD_MIN}–${LINK_PASSWORD_MAX} characters.`;
      throw new AppError("invalid", message, { password: [message] });
    }
    values.passwordHash = input.password === null ? null : await hashPassword(input.password);
  }
  if (input.redirectStatus !== undefined) values.redirectStatus = input.redirectStatus;
  if (input.previewTitle !== undefined) values.previewTitle = input.previewTitle?.trim() || null;
  if (input.previewDescription !== undefined) values.previewDescription = input.previewDescription?.trim() || null;
  return values;
}

/** "import" counts toward the import allowance instead of the daily one for Links made by hand. */
export async function createLink(actor: Actor, input: CreateLinkInput, quota: "manual" | "import" = "manual") {
  await requireRole(actor, "editor");
  const vetted = await vetDestination(input.destination);
  const options = await optionValues(input);
  const domain = await getDefaultDomain(actor.workspaceId);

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
      if (quota === "import") await consumeDaily(tx, actor.workspaceId, "links_imported", LIMITS.importLinksPerDay);
      else await consumeDaily(tx, actor.workspaceId, "links_created", await dailyLinkAllowance(tx, actor.workspaceId));
      const link = await insertLink(tx, {
        workspaceId: actor.workspaceId,
        domainId: domain.id,
        slug,
        ...vetted,
        ...options,
        title: input.title,
        description: input.description,
        createdById: actor.userId,
      });
      if (input.tags?.length) await setLinkTags(tx, actor.workspaceId, link.id, input.tags);
      return link;
    }).catch((error: unknown) => {
      if (isUniqueViolation(error)) return "taken" as const;
      throw error;
    });

    if (typeof result === "object") return { ...result, host: domain.hostname };
    if (custom && result === "retired") {
      throw slugError("conflict", "That Slug was retired and can't be used again.");
    }
    if (custom) throw slugError("conflict", "That Slug is taken.");
  }
  throw new AppError("conflict", "Couldn't generate a free Slug. Try again.");
}

export type UpdateLinkInput = LinkOptions & {
  destination?: string;
  title?: string | null;
  description?: string | null;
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

  const values: Parameters<typeof updateLinkRow>[2] = { ...(await optionValues(input)) };
  if (input.title !== undefined) values.title = input.title;
  if (input.description !== undefined) values.description = input.description;
  if (input.destination !== undefined) Object.assign(values, await vetDestination(input.destination));
  return db.transaction(async (tx) => {
    const link = Object.keys(values).length ? await updateLinkRow(tx, id, values) : await findWorkspaceLink(tx, actor.workspaceId, id);
    if (input.tags !== undefined) await setLinkTags(tx, actor.workspaceId, id, input.tags);
    return link;
  });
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

export type SlugCheck = { available: true; slug: string } | { available: false; slug: string; reason: string };

/** Live check for the Link form: shape, reserved words, Retired slugs and Slugs in use. */
export async function checkSlug(actor: Actor, raw: string, exceptLinkId?: string): Promise<SlugCheck> {
  await requireRole(actor, "editor");
  const slug = normalizeSlug(raw);
  const problem = slugProblem(slug);
  if (problem) return { available: false, slug, reason: problem };
  const own = exceptLinkId ? await findWorkspaceLink(db, actor.workspaceId, exceptLinkId) : undefined;
  const domain = own ? { id: own.domainId } : await getDefaultDomain(actor.workspaceId);
  if (await isSlugRetired(db, domain.id, slug)) return { available: false, slug, reason: "That name was used before and can't be reused." };
  if (own?.slug !== slug && (await isSlugInUse(db, domain.id, slug))) return { available: false, slug, reason: "That name is taken." };
  return { available: true, slug };
}
