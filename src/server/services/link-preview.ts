import "server-only";
import type { Actor } from "@/server/auth/session";
import { fetchPreview } from "@/server/preview/fetch";
import type { DestinationPreview } from "@/server/preview/parse";
import { requireRole } from "./access";
import { checkRateLimit } from "./rate-limits";
import { checkDestinationShape } from "./safety";

const TTL_MS = 10 * 60_000;
const CACHE_MAX = 500;
const cache = new Map<string, { at: number; preview: DestinationPreview | null }>();

export type DestinationCheck =
  | { ok: false; message: string }
  | { ok: true; url: string; preview: DestinationPreview | null };

/** Live check for the Link form: is the URL acceptable, and what will chat apps show for it? */
export async function checkDestination(actor: Actor, raw: string, headers: Headers): Promise<DestinationCheck> {
  await requireRole(actor, "editor");
  const shape = checkDestinationShape(raw);
  if (!shape.ok) return { ok: false, message: shape.message };

  const hit = cache.get(shape.url);
  if (hit && Date.now() - hit.at < TTL_MS) return { ok: true, url: shape.url, preview: hit.preview };

  const limit = await checkRateLimit(`preview:${actor.workspaceId}`, headers, { limit: 30, windowSeconds: 60 });
  if (!limit.allowed) return { ok: true, url: shape.url, preview: null };

  const preview = await fetchPreview(shape.url);
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
  cache.set(shape.url, { at: Date.now(), preview });
  return { ok: true, url: shape.url, preview };
}
