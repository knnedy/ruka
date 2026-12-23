import { FAVICON_KEY, storage, STORAGE_KEY } from "@/server/storage";

// Serves uploads (random, immutable keys) and site icons Ruka already cached (never fetched here).
export async function GET(_: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  const icon = FAVICON_KEY.test(key) && key.endsWith(".png");
  if (!STORAGE_KEY.test(key) && !icon) return new Response("Not found", { status: 404 });
  const body = await storage.get(key);
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": icon ? "image/png" : "image/webp",
      "Cache-Control": icon ? "public, max-age=604800" : "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
