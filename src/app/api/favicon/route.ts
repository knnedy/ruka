import { getSession } from "@/server/auth/session";
import { siteHost } from "@/lib/links/site-color";
import { getFavicon } from "@/server/preview/favicon";
import { checkDestinationShape } from "@/server/services/safety";

// Members only, so it can't be used as an open fetch proxy. Visitors' browsers never call Google.
export async function GET(request: Request) {
  if (!(await getSession())) return new Response(null, { status: 401 });
  const host = siteHost(new URL(request.url).searchParams.get("host") ?? "");
  if (!host || !checkDestinationShape(`https://${host}/`).ok) return new Response(null, { status: 404 });
  const png = await getFavicon(host);
  if (!png) return new Response(null, { status: 404, headers: { "Cache-Control": "private, max-age=86400" } });
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": "private, max-age=604800", "X-Content-Type-Options": "nosniff" },
  });
}
