import { revalidatePath } from "next/cache";
import { requireMember } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { LIMITS } from "@/server/services/limits";
import { importLinks } from "@/server/services/link-import";

export const maxDuration = 300;

const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// A route handler rather than a Server Action, so the 2 MB file limit doesn't raise every action's.
export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (!length || length > LIMITS.importMaxBytes + 64 * 1024) return json(413, { error: "That file is over 2 MB. Split it and import each part." });
  const { actor } = await requireMember();
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return json(400, { error: "Choose a CSV file to import." });
  try {
    const report = await importLinks(actor, await file.text());
    revalidatePath("/links");
    return json(200, report);
  } catch (error) {
    if (error instanceof AppError) return json(error.code === "forbidden" ? 403 : 422, { error: error.message });
    throw error;
  }
}
