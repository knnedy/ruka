"use server";

import { cookies, headers } from "next/headers";
import { z } from "zod";
import { action } from "@/server/action";
import { UNLOCK_COOKIE, unlockLink } from "@/server/services/unlock";

const schema = z.object({ slug: z.string().max(60), password: z.string().min(1).max(200) });

export const unlock = action(schema, async ({ slug, password }) => {
  const requestHeaders = await headers();
  const result = await unlockLink({ host: requestHeaders.get("host"), slug, password, headers: requestHeaders });
  // Scoped to this Link's path, so it is never sent for any other Link.
  (await cookies()).set(UNLOCK_COOKIE, result.token, {
    path: `/${result.slug}`,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: result.maxAge,
  });
  return { redirectTo: `/${result.slug}` };
});
