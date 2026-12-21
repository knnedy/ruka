import { storage, STORAGE_KEY } from "@/server/storage";

// Serves stored images. Keys are random and immutable, so they cache forever.
export async function GET(_: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!STORAGE_KEY.test(key)) return new Response("Not found", { status: 404 });
  const body = await storage.get(key);
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
