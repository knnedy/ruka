"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { normalizeSlug } from "@/lib/links/slug";
import { action } from "@/server/action";
import { CONTINUE_COOKIE } from "@/server/services/redirects";

// The visitor chose to continue: remembered for 10 minutes, for this Link only.
export const continueToLink = action(z.object({ slug: z.string().max(60) }), async ({ slug }) => {
  const normalized = normalizeSlug(slug);
  (await cookies()).set(CONTINUE_COOKIE, "1", {
    path: `/${normalized}`,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
  });
  return { redirectTo: `/${normalized}` };
});
