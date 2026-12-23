import { z } from "zod";
import { requireMember } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { LIMITS } from "@/server/services/limits";
import { uploadImage } from "@/server/services/uploads";

const purpose = z.enum(["avatar", "cover", "background", "block_image", "social_preview", "qr_logo"]);
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// A route handler rather than a Server Action, so the 5 MB limit doesn't raise every action's.
export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (!length || length > LIMITS.uploadMaxBytes + 512 * 1024) return json(413, { error: `Use an image under ${LIMITS.uploadMaxBytes / 1024 / 1024} MB.` });
  const { actor } = await requireMember();
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const parsed = purpose.safeParse(form?.get("purpose"));
  if (!(file instanceof File) || !parsed.success) return json(400, { error: "Choose an image to upload." });
  try {
    const result = await uploadImage(actor, { purpose: parsed.data, file: { type: file.type, size: file.size, bytes: Buffer.from(await file.arrayBuffer()) } });
    return json(201, result);
  } catch (error) {
    if (error instanceof AppError) return json(error.code === "invalid" ? 422 : 400, { error: error.message });
    throw error;
  }
}
