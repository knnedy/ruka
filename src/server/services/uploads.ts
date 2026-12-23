import "server-only";
import { and, eq } from "drizzle-orm";
import sharp from "sharp";
import type { Actor } from "@/server/auth/session";
import db from "@/server/db";
import { uploads } from "@/server/db/schema/uploads";
import { AppError } from "@/server/errors";
import { storage } from "@/server/storage";
import { requireRole } from "./access";
import { LIMITS } from "./limits";

export type UploadPurpose = (typeof uploads.$inferInsert)["purpose"];

const ACCEPTED = new Set(["image/png", "image/jpeg", "image/webp"]);
const FORMATS = new Set(["png", "jpeg", "webp"]);

// Output size per use: cover-cropped to an exact box, or fit inside it.
const SIZES: Record<UploadPurpose, { width: number; height: number; fit: "cover" | "inside" }> = {
  avatar: { width: 400, height: 400, fit: "cover" },
  cover: { width: 1600, height: 600, fit: "cover" },
  background: { width: 2000, height: 2000, fit: "inside" },
  block_image: { width: 1600, height: 1600, fit: "inside" },
  social_preview: { width: 1200, height: 630, fit: "cover" },
  qr_logo: { width: 256, height: 256, fit: "inside" },
};

const invalid = (message: string) => new AppError("invalid", message, { file: [message] });

/** Checks, re-encodes (dropping metadata such as GPS) and stores an image. */
export async function uploadImage(actor: Actor, input: { purpose: UploadPurpose; file: { type: string; size: number; bytes: Buffer } }) {
  await requireRole(actor, "editor");
  const { file } = input;
  if (!ACCEPTED.has(file.type)) throw invalid("Use a PNG, JPEG or WebP image.");
  if (file.size > LIMITS.uploadMaxBytes) throw invalid(`Use an image under ${LIMITS.uploadMaxBytes / 1024 / 1024} MB.`);

  const meta = await sharp(file.bytes).metadata().catch(() => null);
  if (!meta?.format || !FORMATS.has(meta.format) || !meta.width || !meta.height) throw invalid("That file isn't a readable image.");
  if (meta.width * meta.height > 40_000_000) throw invalid("That image is too large. Use one under 40 megapixels.");

  const size = SIZES[input.purpose];
  const { data, info } = await sharp(file.bytes, { limitInputPixels: 40_000_000 })
    .rotate()
    .resize({ width: size.width, height: size.height, fit: size.fit, withoutEnlargement: size.fit === "inside" })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  const id = crypto.randomUUID();
  const storageKey = `${actor.workspaceId}/${id}.webp`;
  await storage.put(storageKey, data, "image/webp");
  const [row] = await db
    .insert(uploads)
    .values({ id, workspaceId: actor.workspaceId, storageKey, purpose: input.purpose, contentType: "image/webp", byteSize: data.length, width: info.width, height: info.height, createdById: actor.userId })
    .returning();
  return { id: row.id, url: storage.url(storageKey), width: info.width, height: info.height };
}

export async function getUploadUrl(workspaceId: string, id: string) {
  const [row] = await db.select({ key: uploads.storageKey }).from(uploads).where(and(eq(uploads.id, id), eq(uploads.workspaceId, workspaceId)));
  return row ? storage.url(row.key) : null;
}

export async function deleteUpload(actor: Actor, id: string) {
  await requireRole(actor, "editor");
  const [row] = await db.delete(uploads).where(and(eq(uploads.id, id), eq(uploads.workspaceId, actor.workspaceId))).returning();
  if (row) await storage.delete(row.storageKey);
}
