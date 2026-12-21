import "server-only";
import { customAlphabet } from "nanoid";
import { GENERATED_SLUG_ALPHABET, GENERATED_SLUG_LENGTH, normalizeSlug, slugProblem } from "@/lib/links/slug";
import type { Actor } from "@/server/auth/session";
import { insertLink, isSlugInUse, isSlugRetired, lockSlug } from "@/server/data/links";
import db from "@/server/db";
import { isUniqueViolation } from "@/server/db/errors";
import { AppError } from "@/server/errors";
import { requireRole } from "./access";
import { getSharedDomain } from "./domains";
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
