import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

// Ruka's own hosts; any other host on "/" is a custom Domain. LAN addresses are dev phones.
const OWN = new Set([process.env.NEXT_PUBLIC_SHORT_DOMAIN, process.env.BETTER_AUTH_URL && new URL(process.env.BETTER_AUTH_URL).host].filter(Boolean).map((h) => String(h).toLowerCase()));
const isCustomHost = (host: string) => !OWN.has(host) && !/^(localhost|127\.|\d+\.\d+\.\d+\.\d+)(:|$)/.test(host);

// Optimistic check only: no network or database call. Layouts verify the real session.
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const host = request.headers.get("host")?.toLowerCase() ?? "";
    return isCustomHost(host) ? NextResponse.rewrite(new URL("/domain-root", request.url)) : NextResponse.next();
  }
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/links/:path*",
    "/bio/:path*",
    "/qr/:path*",
    "/stats/:path*",
    "/domains/:path*",
    "/settings/:path*",
  ],
};
